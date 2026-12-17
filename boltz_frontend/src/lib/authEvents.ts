const alvo = new EventTarget();
const SESSAO_EXPIRADA  = 'sessao-expirada';

export function emitirSessaoExpirada(): void {

    alvo.dispatchEvent(new Event(SESSAO_EXPIRADA));
}

export function aoExpirarSessao(callback: () => void): () => void {

    alvo.addEventListener(SESSAO_EXPIRADA, callback);
    return () => alvo.removeEventListener(SESSAO_EXPIRADA, callback);

}