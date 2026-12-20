/**
 * Névoa vermelha + clarão + raios caindo. Tudo decorativo (aria-hidden).
 * As cores vêm das variáveis do globals.css, então o tema claro/escuro troca sozinho.
 *
 * Uso:
 *  Painel:
 *  ```ts
 *      <div className="relative overflow-hidden">
 *          <Atmosphere className="absolute inset-0" />
 *      </div>
 *  ```
 * Fundo da tela:
 *  ```ts
 *      <Atmosphere className="fixed inset-0 -z-10" />
 *  ```
 * Versão leve:
 *  ```ts
 *      <Atmosphere lite className="..." />
 *  ```
 * Desempenho: em telas pequenas (< md) só aparece o raio principal, sem o brilho borrado e
 * com duas manchas de névoa. Com 'lite', é assim em qualquer tamanho.
**/
import { Fragment, useId, type CSSProperties } from "react";

// Cada raio: o 1º path é o tronco, os demais são ramificações.
// t = duração do ciclo (s) · d = atraso (s, negativo = começa no meio do ciclo)
// minor = raio secundário (some no modo leve) · box = [x, y, largura, altura] do raio
const BOLTS = [
    {
        t: 8,
        d: -1,
        minor: false,
        box: [388, -20, 191, 630],
        paths: [
            "M480 -20L483 -10L480 -1L478 7L480 17L476 26L477 38L477 48L474 59L478 69L481 79L483 91L490 101L489 112L494 122L488 130L488 138L486 148L489 160L489 171L483 180L478 191L475 199L472 210L472 221L468 229L460 237L454 247L454 256L452 265L454 276L452 286L448 297L446 305L447 314L441 324L439 333L438 344L439 355L433 364L429 374L429 383L423 392L426 403L427 413L430 423L437 434L439 445L437 455L433 464L433 475L427 486L419 495L414 507L413 516L418 526L418 536L419 545L422 555L418 566L420 575L418 584L418 592L420 602L425 610",
            "M489 171L493 178L498 187L501 194L507 201L515 206L523 214L529 222L537 228L545 235L548 242L550 250L550 258L552 264L559 273L566 283L579 291",
            "M448 297L444 307L436 314L431 322L427 328L427 336L421 343L422 351L424 357L423 365L418 372L413 377L406 384L403 390L399 396L391 402L388 407",
            "M427 413L438 420L446 427L457 434L467 439L471 446L478 454L487 461L498 467L500 472L505 479L516 485L522 491L525 496L529 501L532 507L537 513",
        ],
    },
    {
        t: 11,
        d: -5,
        minor: true,
        box: [64, -20, 126, 290],
        paths: [
            "M150 -20L149 -15L150 -11L151 -8L146 -3L149 3L146 8L146 13L150 18L148 23L143 26L144 32L147 37L148 42L145 46L148 53L145 59L143 62L138 66L133 71L124 75L120 78L115 81L113 87L114 91L117 96L114 99L114 103L112 107L110 112L111 115L111 119L106 123L107 129L114 135L115 141L115 145L120 148L125 152L130 156L131 162L135 165L136 169L138 174L142 178L135 181L133 186L134 190L134 194L135 199L132 202L132 207L126 213L130 217L128 224L129 231L134 237L134 241L136 244L136 247L134 251L133 256L128 261L123 265L120 270",
            "M114 99L111 104L109 109L106 115L102 121L103 124L102 129L101 134L101 138L102 142L97 144L93 149L91 154L85 157L83 161L76 166L64 169",
            "M130 156L131 160L137 162L136 167L139 171L141 173L146 177L153 180L159 184L165 187L173 190L178 193L182 198L182 203L185 208L188 212L190 216",
        ],
    },
    {
        t: 13,
        d: -9,
        minor: true,
        box: [561, -20, 62, 350],
        paths: [
            "M590 -20L594 -14L595 -8L595 -4L599 1L604 5L609 11L616 16L618 20L617 25L613 28L615 34L615 39L615 45L613 50L620 58L620 64L619 71L621 77L623 84L621 90L621 95L616 102L616 110L610 116L611 121L609 125L614 130L616 135L618 141L617 149L613 154L611 159L608 164L611 171L608 178L602 186L597 194L595 200L597 205L597 210L596 215L593 220L592 224L590 228L595 234L594 239L599 245L602 250L605 254L602 260L603 266L602 271L600 274L600 277L595 281L596 286L594 291L595 297L590 302L589 306L582 312L574 318L572 324L565 330",
            "M611 159L612 164L607 169L610 173L612 177L607 182L604 188L604 194L602 200L594 206L589 211L585 215L583 221L577 224L574 228L565 234L561 239",
        ],
    },
];

// Camadas desenhadas (animadas): halo suave, corpo e núcleo branco. Sem blur.
const BODY = [
    { cls: "stroke-bolt-mid/25", main: 12, branch: 6 },
    { cls: "stroke-bolt-mid", main: 4, branch: 2 },
    { cls: "stroke-bolt-core", main: 1.5, branch: 1 },
];

const timing = (t: number, d: number) =>
    ({ "--bolt-t": `${t}s`, "--bolt-d": `${d}s` }) as CSSProperties;

const SVG = "absolute inset-0 h-full w-full";

export function Atmosfera({ className = "", lite = false }: { className?: string; lite?: boolean }) {
    const uid = useId().replace(/:/g, "");
    const extra = lite ? "hidden" : "hidden md:block"; // só em telas grandes (e fora do modo leve)

    return (
        <div aria-hidden className={`pointer-events-none overflow-hidden ${className}`}>
            {/* Névoa: manchas que derivam devagar (só transform, roda na GPU) */}
            <div className="absolute -bottom-32 -left-36 h-115 w-140 animate-fog will-change-transform bg-[radial-gradient(closest-side,var(--fog-1),transparent)]" />
            <div className="absolute -right-30 -top-25 h-105 w-130 animate-fog-slow will-change-transform bg-[radial-gradient(closest-side,var(--fog-2),transparent)]" />
            <div className={`${extra} absolute left-40 top-56 h-75 w-90 animate-fog will-change-transform bg-[radial-gradient(closest-side,var(--fog-3),transparent)]`} />

            {/* Clarão: acende o fundo quando o raio principal cai (mesmo t e d dele) */}
            <div
                style={timing(BOLTS[0].t, BOLTS[0].d)}
                className="bolt-flash absolute inset-0 opacity-0 bg-[radial-gradient(circle_at_66%_22%,var(--flash),transparent_60%)]"
            />

            {BOLTS.map((bolt, i) => {
                const [x, y, w, h] = bolt.box;
                const filterId = `${uid}-${i}`;
                return (
                    <Fragment key={i}>
                        {/* Brilho borrado: desenhado UMA vez (estático) e só pisca por opacidade. Só em telas grandes. */}
                        <svg
                            viewBox="0 0 640 720"
                            preserveAspectRatio="xMidYMin slice"
                            className={`${extra} ${SVG} bolt-strike`}
                            style={timing(bolt.t, bolt.d)}
                        >
                            <defs>
                                <filter id={filterId} filterUnits="userSpaceOnUse" x={x - 40} y={y - 40} width={w + 80} height={h + 80}>
                                    <feGaussianBlur stdDeviation="8" />
                                </filter>
                            </defs>
                            <g filter={`url(#${filterId})`}>
                                {bolt.paths.map((d, j) => (
                                    <path key={j} d={d} fill="none" className="stroke-bolt-glow" strokeWidth={j === 0 ? 16 : 8} />
                                ))}
                            </g>
                        </svg>

                        {/* O raio em si: o traço se desenha (dashoffset), sem nenhum filtro */}
                        <svg
                            viewBox="0 0 640 720"
                            preserveAspectRatio="xMidYMin slice"
                            className={`${bolt.minor ? extra : ""} ${SVG} bolt-group`}
                            style={timing(bolt.t, bolt.d)}
                        >
                            {BODY.map((layer) =>
                                bolt.paths.map((d, j) => (
                                    <path
                                        key={`${layer.cls}-${j}`}
                                        d={d}
                                        pathLength={1}
                                        className={`${j === 0 ? "bolt-main" : "bolt-branch"} ${layer.cls}`}
                                        strokeWidth={j === 0 ? layer.main : layer.branch}
                                    />
                                )),
                            )}
                        </svg>
                    </Fragment>
                );
            })}
        </div>
    );
}
