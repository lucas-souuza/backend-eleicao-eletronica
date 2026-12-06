import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  Candidato,
  CandidatoFormulario,
  Cargo,
  Cedula,
  Candidatura,
  CandidaturaFormulario,
  Eleicao,
  Eleitor,
  EleitorFormulario,
  InscricaoEleitor,
  Partido,
} from '../models';

/** Endpoints usados nos cadastros de candidatos, eleitores e vínculos eleitorais. */
@Injectable({ providedIn: 'root' })
export class CadastrosService {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl;

  listarCandidatos(): Observable<Candidato[]> {
    return this.http.get<Candidato[]>(`${this.url}/candidatos`);
  }

  cadastrarCandidato(dados: CandidatoFormulario): Observable<Candidato> {
    return this.http.post<Candidato>(`${this.url}/candidatos`, dados);
  }

  listarEleitores(): Observable<Eleitor[]> {
    return this.http.get<Eleitor[]>(`${this.url}/eleitores`);
  }

  cadastrarEleitor(dados: EleitorFormulario): Observable<Eleitor> {
    return this.http.post<Eleitor>(`${this.url}/eleitores`, dados);
  }

  listarEleicoes(): Observable<Eleicao[]> {
    return this.http.get<Eleicao[]>(`${this.url}/eleicoes`);
  }

  listarCargos(): Observable<Cargo[]> {
    return this.http.get<Cargo[]>(`${this.url}/cargos`);
  }

  listarPartidos(): Observable<Partido[]> {
    return this.http.get<Partido[]>(`${this.url}/partidos`);
  }

  consultarCedula(eleicaoId: string): Observable<Cedula> {
    return this.http.get<Cedula>(`${this.url}/eleicoes/${eleicaoId}/candidaturas`);
  }

  cadastrarCandidatura(dados: CandidaturaFormulario): Observable<Candidatura> {
    return this.http.post<Candidatura>(`${this.url}/candidaturas`, dados);
  }

  excluirCandidatura(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/candidaturas/${id}`);
  }

  inscreverEleitor(dados: Pick<InscricaoEleitor, 'eleitorId' | 'eleicaoId'>): Observable<InscricaoEleitor> {
    return this.http.post<InscricaoEleitor>(`${this.url}/inscricoes-eleitor`, dados);
  }

  excluirInscricao(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/inscricoes-eleitor/${id}`);
  }
}
