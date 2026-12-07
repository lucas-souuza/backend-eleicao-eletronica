import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Cedula, Resultado, VotoRequisicao, VotoResposta } from '../models';

/**
 * Comunicação com os endpoints de cédula, votação e resultados.
 * O token JWT é colocado pelo authInterceptor.
 */
@Injectable({ providedIn: 'root' })
export class VotacaoService {
  private readonly http = inject(HttpClient);
  private readonly eleicoesUrl = `${environment.apiUrl}/eleicoes`;
  private readonly votosUrl = `${environment.apiUrl}/votos`;

  /** GET /eleicoes/{eleicaoId}/candidaturas. */
  consultarCedula(eleicaoId: string): Observable<Cedula> {
    return this.http.get<Cedula>(`${this.eleicoesUrl}/${eleicaoId}/candidaturas`);
  }

  /** POST /votos. */
  registrarVoto(dados: VotoRequisicao): Observable<VotoResposta> {
    return this.http.post<VotoResposta>(this.votosUrl, dados);
  }

  /** GET /eleicoes/{eleicaoId}/resultados. */
  consultarResultados(eleicaoId: string): Observable<Resultado> {
    return this.http.get<Resultado>(`${this.eleicoesUrl}/${eleicaoId}/resultados`);
  }
}
