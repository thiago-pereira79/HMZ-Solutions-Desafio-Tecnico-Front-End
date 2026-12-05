import axios from 'axios';
import { ZodError } from 'zod';
export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response)
      return 'Não foi possível conectar à API. Verifique sua conexão e tente novamente.';
    switch (error.response.status) {
      case 400:
        return 'Dados não aceitos pela API. No login, confira as credenciais públicas de demonstração.';
      case 401:
      case 403:
        return 'A API recusou o acesso. Verifique a disponibilidade e as regras atuais da ReqRes.';
      case 404:
        return 'Usuário não encontrado.';
      case 429:
        return 'Limite de requisições da API atingido. Aguarde antes de tentar novamente.';
      default:
        return 'A API está indisponível no momento. Tente novamente mais tarde.';
    }
  }
  if (error instanceof ZodError)
    return 'A API retornou dados em formato inesperado. Tente novamente mais tarde.';
  return error instanceof Error ? error.message : 'Não foi possível concluir a operação.';
}
