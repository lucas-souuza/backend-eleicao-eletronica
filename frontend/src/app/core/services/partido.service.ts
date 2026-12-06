import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Partido, PartidoFormulario } from '../models';

/**
 * Comunicação com a API de partidos.
 * O token JWT é colocado pelo authInterceptor, por isso não aparece aqui.
 *
 * Este service serve de modelo para os outros (eleições, candidatos, eleitores...).
 */
@Injectable({ providedIn: 'root' })
export class PartidoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/partidos`;

  /** GET /partidos — qualquer perfil logado. */
  listar(): Observable<Partido[]> {
    return this.http.get<Partido[]>(this.url);
  }

  /** POST /partidos — só CHEFE_SECAO. */
  cadastrar(dados: PartidoFormulario): Observable<Partido> {
    return this.http.post<Partido>(this.url, dados);
  }

  /** PATCH /partidos/{id} — só CHEFE_SECAO. */
  alterar(id: string, dados: Partial<PartidoFormulario>): Observable<Partido> {
    return this.http.patch<Partido>(`${this.url}/${id}`, dados);
  }

  /** DELETE /partidos/{id} — só CHEFE_SECAO. A API devolve 204 (sem corpo). */
  excluir(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
