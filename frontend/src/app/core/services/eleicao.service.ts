import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Eleicao, EleicaoFormulario } from '../models';

/** Comunicação com os endpoints de eleições da API. */
@Injectable({ providedIn: 'root' })
export class EleicaoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/eleicoes`;

  listar(): Observable<Eleicao[]> {
    return this.http.get<Eleicao[]>(this.url);
  }

  cadastrar(dados: EleicaoFormulario): Observable<Eleicao> {
    return this.http.post<Eleicao>(this.url, dados);
  }

  alterar(id: string, dados: Partial<EleicaoFormulario>): Observable<Eleicao> {
    return this.http.patch<Eleicao>(`${this.url}/${id}`, dados);
  }

  excluir(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  abrir(id: string): Observable<Eleicao> {
    return this.http.patch<Eleicao>(`${this.url}/${id}/abrir`, {});
  }

  encerrar(id: string): Observable<Eleicao> {
    return this.http.patch<Eleicao>(`${this.url}/${id}/encerrar`, {});
  }
}
