import axios from "axios";
import { env } from "../config/env";

// Wrapper fino sobre a Facebook Graph API (Facebook Pages + Instagram Graph
// API para contas comerciais). Exige um Facebook App configurado em
// developers.facebook.com com os produtos "Facebook Login" e
// "Instagram Graph API" — ver FACEBOOK_APP_ID/SECRET no .env.
const GRAPH_URL = `https://graph.facebook.com/${env.FACEBOOK_GRAPH_VERSION}`;

export function montarUrlAutorizacao(state: string): string {
  const params = new URLSearchParams({
    client_id: env.FACEBOOK_APP_ID,
    redirect_uri: env.FACEBOOK_REDIRECT_URI,
    state,
    scope: [
      "pages_show_list",
      "pages_read_engagement",
      "pages_manage_posts",
      "instagram_basic",
      "instagram_content_publish",
      "business_management",
    ].join(","),
  });
  return `https://www.facebook.com/${env.FACEBOOK_GRAPH_VERSION}/dialog/oauth?${params.toString()}`;
}

export async function trocarCodigoPorToken(code: string): Promise<{ access_token: string; expires_in?: number }> {
  const { data } = await axios.get(`${GRAPH_URL}/oauth/access_token`, {
    params: {
      client_id: env.FACEBOOK_APP_ID,
      client_secret: env.FACEBOOK_APP_SECRET,
      redirect_uri: env.FACEBOOK_REDIRECT_URI,
      code,
    },
  });
  return data;
}

export async function obterTokenLongaDuracao(shortLivedToken: string): Promise<{ access_token: string; expires_in: number }> {
  const { data } = await axios.get(`${GRAPH_URL}/oauth/access_token`, {
    params: {
      grant_type: "fb_exchange_token",
      client_id: env.FACEBOOK_APP_ID,
      client_secret: env.FACEBOOK_APP_SECRET,
      fb_exchange_token: shortLivedToken,
    },
  });
  return data;
}

export interface PaginaFacebook {
  id: string;
  name: string;
  access_token: string;
  instagram_business_account?: { id: string };
}

export async function listarPaginasDoUsuario(userAccessToken: string): Promise<PaginaFacebook[]> {
  const { data } = await axios.get(`${GRAPH_URL}/me/accounts`, {
    params: {
      access_token: userAccessToken,
      fields: "id,name,access_token,instagram_business_account",
    },
  });
  return data.data;
}

// Publica uma foto (com legenda) na Página do Facebook.
export async function publicarFotoNaPagina(params: {
  pageId: string;
  pageAccessToken: string;
  imageUrl: string;
  caption: string;
}): Promise<{ id: string }> {
  const { data } = await axios.post(`${GRAPH_URL}/${params.pageId}/photos`, null, {
    params: {
      url: params.imageUrl,
      caption: params.caption,
      access_token: params.pageAccessToken,
    },
  });
  return data;
}

// Publica no Instagram em duas etapas: cria o container de mídia e depois publica.
export async function publicarNoInstagram(params: {
  igUserId: string;
  accessToken: string;
  imageUrl: string;
  caption: string;
}): Promise<{ id: string }> {
  const { data: container } = await axios.post(`${GRAPH_URL}/${params.igUserId}/media`, null, {
    params: {
      image_url: params.imageUrl,
      caption: params.caption,
      access_token: params.accessToken,
    },
  });

  const { data: publicado } = await axios.post(`${GRAPH_URL}/${params.igUserId}/media_publish`, null, {
    params: {
      creation_id: container.id,
      access_token: params.accessToken,
    },
  });

  return publicado;
}
