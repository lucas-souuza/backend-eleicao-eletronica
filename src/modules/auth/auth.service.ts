// src/auth/auth.service.ts

import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { QueryFailedError, Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';

import { Usuario } from '../usuario/entities/usuario.entity';
import { Eleitor } from '../eleitor/entities/eleitor.entity';
import { Perfil } from '../perfil/entities/perfil.entity';
import { CadastrarEleitorDto } from '../eleitor/dto/cadastrar-eleitor.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    private readonly jwtService: JwtService,
  ) {}

  async cadastrarEleitor(dto: CadastrarEleitorDto) {
    try {
      return await this.usuarioRepository.manager.transaction(
        async (manager) => {
          const usuarioRepository = manager.getRepository(Usuario);
          const eleitorRepository = manager.getRepository(Eleitor);
          const perfilRepository = manager.getRepository(Perfil);

          const perfilEleitor = await perfilRepository.findOneBy({
            nome: 'ELEITOR',
          });

          if (!perfilEleitor) {
            throw new InternalServerErrorException(
              'Perfil ELEITOR não encontrado. Confira a migration de dados iniciais.',
            );
          }

          const usuario = usuarioRepository.create({
            email: dto.email.trim().toLowerCase(),
            senha: await bcrypt.hash(dto.senha, 12),
            perfil: perfilEleitor,
          });
          const usuarioSalvo = await usuarioRepository.save(usuario);

          const eleitor = eleitorRepository.create({
            usuario: usuarioSalvo,
            nome: dto.nome.trim(),
            cpf: dto.cpf,
            tituloEleitor: dto.titulo,
            telefone: dto.telefone?.trim() || null,
          });
          const eleitorSalvo = await eleitorRepository.save(eleitor);

          return {
            id: eleitorSalvo.id,
            nome: eleitorSalvo.nome,
            email: usuarioSalvo.email,
            criadoEm: eleitorSalvo.criadoEm,
          };
        },
      );
    } catch (erro) {
      if (
        erro instanceof QueryFailedError &&
        (erro.driverError as { code?: string }).code === '23505'
      ) {
        throw new ConflictException(
          'Já existe um usuário com esse e-mail, CPF ou título eleitoral.',
        );
      }

      throw erro;
    }
  }

  async login(dto: LoginDto) {
    const usuario = await this.usuarioRepository.findOne({
      where: { email: dto.email },
      relations: { perfil: true },
    });

    const senhaValida =
      usuario && (await bcrypt.compare(dto.senha, usuario.senha));

    if (!usuario || !senhaValida) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }

    const payload = {
      sub: usuario.id,
      perfil: usuario.perfil.nome,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      access_token: accessToken,
      token_type: 'Bearer',
      perfil: usuario.perfil.nome,
      expires_in: this.calcularValidadeEmSegundos(accessToken),
    };
  }

  /** Dados do usuário autenticado, incluindo o nome (eleitor ou candidato). */
  async usuarioAtual(usuarioId: string, perfil: string) {
    const usuario = await this.usuarioRepository.findOne({
      where: { id: usuarioId },
      relations: { eleitor: true, candidato: true },
    });

    if (!usuario) {
      throw new UnauthorizedException('Usuário não encontrado.');
    }

    return {
      usuarioId: usuario.id,
      perfil,
      email: usuario.email,
      // O chefe de seção não tem cadastro de eleitor/candidato.
      nome: usuario.eleitor?.nome ?? usuario.candidato?.nome ?? null,
    };
  }

  private calcularValidadeEmSegundos(token: string): number {
    const dados = this.jwtService.decode<{ exp?: number; iat?: number }>(token);

    return dados?.exp && dados?.iat ? dados.exp - dados.iat : 0;
  }
}
