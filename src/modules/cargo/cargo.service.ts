import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Cargo } from './entities/cargo.entity';

@Injectable()
export class CargoService {
  constructor(
    @InjectRepository(Cargo)
    private readonly cargoRepository: Repository<Cargo>,
  ) {}

  async listar() {
    const cargos = await this.cargoRepository.find({
      order: { nome: 'ASC' },
    });

    // O banco devolve o ID do cargo como número (smallint); a API usa texto.
    return cargos.map((cargo) => ({ id: String(cargo.id), nome: cargo.nome }));
  }
}
