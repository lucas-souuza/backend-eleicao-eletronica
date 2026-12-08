import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  Eleitor,
  EleitorFormulario,
  LoginRequisicao,
  LoginResposta,
  Perfil,
  UsuarioAtual,
} from '../models';

const CHAVE_SESSAO = 'eleicao.sessao';

/** O que fica salvo no aparelho depois do login. */
interface Sessao {
  token: string;
  perfil: Perfil;
  /** Momento em que o token expira (milissegundos). */
  expiraEm: number;
  usuario: UsuarioAtual | null;
}

/**
 * Cuida do login, do token JWT e dos dados do usuário logado.
 *
 * A sessão fica no localStorage, então o usuário continua logado
 * se fechar e abrir o app (até o token expirar).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly url = `${environment.apiUrl}/auth`;

  private readonly sessao = signal<Sessao | null>(this.lerSessaoSalva());

  /** Usuário logado (nome, e-mail, perfil). */
  readonly usuario = computed(() => this.sessao()?.usuario ?? null);

  /** Perfil do usuário logado: CHEFE_SECAO, ELEITOR ou CANDIDATO. */
  readonly perfil = computed(() => this.sessao()?.perfil ?? null);

  /** Faz login na API, salva o token e busca os dados do usuário. */
  async entrar(dados: LoginRequisicao): Promise<UsuarioAtual> {
    const resposta = await firstValueFrom(this.http.post<LoginResposta>(`${this.url}/login`, dados));

    this.salvarSessao({
      token: resposta.access_token,
      perfil: resposta.perfil,
      expiraEm: Date.now() + resposta.expires_in * 1000,
      usuario: null,
    });

    return this.carregarUsuario();
  }

  /** Cria publicamente uma conta de eleitor, sem permitir escolher o perfil. */
  cadastrarEleitor(dados: EleitorFormulario) {
    return this.http.post<Eleitor>(`${this.url}/cadastro`, dados);
  }

  /** Busca na API (GET /auth/me) o nome, e-mail e perfil do usuário logado. */
  async carregarUsuario(): Promise<UsuarioAtual> {
    const usuario = await firstValueFrom(this.http.get<UsuarioAtual>(`${this.url}/me`));
    const atual = this.sessao();
    if (atual) {
      this.salvarSessao({ ...atual, usuario, perfil: usuario.perfil });
    }
    return usuario;
  }

  /** Apaga a sessão e volta para a tela de login. */
  async sair(): Promise<void> {
    this.salvarSessao(null);
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  /** Token JWT para enviar no cabeçalho Authorization (null se não houver). */
  obterToken(): string | null {
    return this.estaAutenticado() ? this.sessao()!.token : null;
  }

  /** true se existe um token salvo e ele ainda não expirou. */
  estaAutenticado(): boolean {
    const sessao = this.sessao();
    return !!sessao && sessao.expiraEm > Date.now();
  }

  /** true se o usuário logado tem um dos perfis informados. */
  temPerfil(...perfis: Perfil[]): boolean {
    const perfil = this.perfil();
    return !!perfil && perfis.includes(perfil);
  }

  private salvarSessao(sessao: Sessao | null): void {
    this.sessao.set(sessao);
    try {
      if (sessao) {
        localStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
      } else {
        localStorage.removeItem(CHAVE_SESSAO);
      }
    } catch {
      // Sem acesso ao armazenamento: a sessão fica só na memória.
    }
  }

  private lerSessaoSalva(): Sessao | null {
    try {
      const texto = localStorage.getItem(CHAVE_SESSAO);
      const sessao = texto ? (JSON.parse(texto) as Sessao) : null;
      return sessao && sessao.expiraEm > Date.now() ? sessao : null;
    } catch {
      return null;
    }
  }
}
