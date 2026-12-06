// src/auth/auth.service.ts

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';

import { Usuario } from '../usuario/entities/usuario.entity';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    private readonly jwtService: JwtService,
  ) {}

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
