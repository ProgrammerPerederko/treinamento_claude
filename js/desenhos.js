// Desenhos do site. As placas não conquistadas são apagadas pelo CSS.
export const PAISAGEM = `<svg class="paisagem" aria-hidden="true" viewBox="0 0 1280 540" preserveAspectRatio="xMidYMax slice">
<circle cx="1060" cy="120" r="54" fill="#FFF3C4"></circle>
<path d="M0 330 C140 250 260 270 390 320 C520 240 690 230 820 310 C960 240 1120 250 1280 320 V540 H0Z" fill="#8FBFD6"></path>
<path d="M0 380 C180 320 330 340 520 385 C720 330 980 330 1280 385 V540 H0Z" fill="#5E9A86"></path>
<path d="M0 410 C300 385 900 385 1280 410 V540 H0Z" fill="#3F7D67"></path>
<g transform="translate(240 0)"><path d="M800 392 L856 392 L1240 540 L420 540Z" fill="#343B41"></path>
<path d="M804 392 L808 392 L470 540 L446 540Z" fill="#FFFFFF"></path>
<path d="M848 392 L852 392 L1214 540 L1190 540Z" fill="#FFFFFF"></path>
<path d="M827 400 L830 400 L831 414 L826 414Z M825 424 L832 424 L834 446 L823 446Z M822 460 L835 460 L838 492 L819 492Z M818 508 L839 508 L842 540 L815 540Z" fill="#FFC72C"></path></g>
</svg>`;

export const pracaDePedagio = (fase, aberta) => `<svg class="praca" role="img" aria-label="Praça de pedágio com a cancela ${aberta ? 'aberta' : 'fechada'}" viewBox="0 0 1280 330" preserveAspectRatio="xMidYMax slice">
<path d="M0 170C160 110 320 130 480 165C660 105 860 110 1010 160C1110 125 1210 130 1280 150V330H0Z" fill="#8FBFD6"></path>
<path d="M0 214C300 188 940 188 1280 214V330H0Z" fill="#3F7D67"></path>
<path d="M0 250H1280V330H0Z" fill="#343B41"></path>
<path d="M0 252H1280" stroke="#FFFFFF" stroke-width="4"></path>
<path d="M0 294H1280" stroke="#FFC72C" stroke-width="5" stroke-dasharray="34 26"></path>
<path d="M548 72H562V250H548ZM888 72H902V250H888Z" fill="#7C878F"></path><path d="M557 72H562V250H557ZM897 72H902V250H897Z" fill="#58636B"></path>

<path d="M572 142H652V250H572Z" fill="#FFFFFF"></path><path d="M632 142H652V250H632Z" fill="#D5DDE2"></path><path d="M582 154H624V196H582Z" fill="#6FA9C6"></path><path d="M582 154H600L582 178Z" fill="#A7D0E3"></path><path d="M566 132H658V144H566Z" fill="#C2410C"></path>
<path d="M672 196H692V252H672Z" fill="#20262B"></path>
<g class="braco" style="transform-origin: 682px 206px; transform: rotate(${aberta ? -72 : 0}deg)"><path d="M682 199H880V213H682Z" fill="#FFFFFF"></path><path d="M706 199H734L728 213H700ZM762 199H790L784 213H756ZM818 199H846L840 213H812Z" fill="#C2410C"></path></g>
<circle cx="682" cy="206" r="10" fill="#FFC72C"></circle>
<path d="M500 44H950L932 84H518Z" fill="#0A4DA3"></path><path d="M518 84H932L926 96H524Z" fill="#07366F"></path>
<text x="725" y="73" text-anchor="middle" font-family="Overpass, sans-serif" font-weight="800" font-size="25" fill="#FFFFFF">Pedágio: ${fase}</text>
<circle cx="866" cy="126" r="17" fill="#20262B"></circle><circle cx="866" cy="126" r="11" fill="${aberta ? '#4CC38A' : '#FF6B57'}"></circle>
<g transform="translate(300 232)"><path d="M0 62V38L22 32L44 8H96L122 32L150 40V62Z" fill="#FFFFFF"></path><path d="M0 50H150V62H0Z" fill="#D5DDE2"></path><path d="M34 32L49 15H68V32ZM74 15H93L110 32H74Z" fill="#0A4DA3"></path><circle cx="34" cy="63" r="14" fill="#0F1214"></circle><circle cx="34" cy="63" r="6" fill="#C9D1D6"></circle><circle cx="118" cy="63" r="14" fill="#0F1214"></circle><circle cx="118" cy="63" r="6" fill="#C9D1D6"></circle></g>
</svg>`;

export const DESENHO_PLACA = {
  commit: `<svg aria-hidden="true" width="128" height="128" viewBox="0 0 128 128"><rect x="8" y="8" width="112" height="112" rx="12" fill="#0A4DA3"></rect><rect x="15" y="15" width="98" height="98" rx="7" fill="none" stroke="#FFFFFF" stroke-width="4"></rect><path d="M28 64H48M80 64H100" stroke="#FFFFFF" stroke-width="9"></path><circle cx="64" cy="64" r="16" fill="none" stroke="#FFFFFF" stroke-width="9"></circle></svg>`,
  conflito: `<svg aria-hidden="true" width="128" height="128" viewBox="0 0 128 128"><path d="M42 6H86L122 42V86L86 122H42L6 86V42Z" fill="#B42318"></path><path d="M45 14H83L114 45V83L83 114H45L14 83V45Z" fill="none" stroke="#FFFFFF" stroke-width="4"></path><path d="M40 96V84C40 68 64 70 64 52V34M88 96V84C88 68 64 70 64 52M50 46L64 32L78 46" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
  par: `<svg aria-hidden="true" width="128" height="128" viewBox="0 0 128 128"><rect x="24" y="24" width="80" height="80" rx="8" fill="#FFC72C" transform="rotate(45 64 64)"></rect><rect x="30" y="30" width="68" height="68" rx="4" fill="none" stroke="#20262B" stroke-width="4" transform="rotate(45 64 64)"></rect><circle cx="54" cy="64" r="17" fill="none" stroke="#20262B" stroke-width="7"></circle><circle cx="74" cy="64" r="17" fill="none" stroke="#20262B" stroke-width="7"></circle></svg>`,
  cabeca: `<svg aria-hidden="true" width="128" height="128" viewBox="0 0 128 128"><circle cx="64" cy="64" r="57" fill="#FFFFFF" stroke="#B42318" stroke-width="12"></circle><path d="M64 46C54 38 42 38 34 41V84C42 81 54 81 64 89C74 81 86 81 94 84V41C86 38 74 38 64 46ZV89" fill="none" stroke="#20262B" stroke-width="6" stroke-linejoin="round"></path><path d="M27 27L101 101" stroke="#B42318" stroke-width="10"></path></svg>`,
  semana: `<svg aria-hidden="true" width="128" height="128" viewBox="0 0 128 128"><rect x="8" y="8" width="112" height="112" rx="12" fill="#0A4DA3" stroke="#FFFFFF" stroke-width="4"></rect><path d="M36 96V36H70V96M30 96H76M70 58H80C88 58 86 84 94 84C101 84 98 60 98 52L86 40M44 46H62V58H44Z" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"></path></svg>`,
  janela: `<svg aria-hidden="true" width="128" height="128" viewBox="0 0 128 128"><rect x="24" y="24" width="80" height="80" rx="8" fill="#FFC72C" stroke="#20262B" stroke-width="4" transform="rotate(45 64 64)"></rect><path d="M42 44H86V84H42ZM42 57H86M64 57V84" fill="none" stroke="#20262B" stroke-width="6" stroke-linejoin="round"></path></svg>`,
  camadas: `<svg aria-hidden="true" width="128" height="128" viewBox="0 0 128 128"><circle cx="64" cy="64" r="56" fill="#0B6B47" stroke="#FFFFFF" stroke-width="4"></circle><path d="M38 46H90M38 64H90M38 82H90" stroke-width="10" stroke="#FFFFFF" stroke-linecap="round"></path></svg>`,
  pedagio: `<svg aria-hidden="true" width="128" height="128" viewBox="0 0 128 128"><path d="M42 6H86L122 42V86L86 122H42L6 86V42Z" fill="#B42318" stroke="#FFFFFF" stroke-width="4"></path><path d="M32 92V56H52V92M52 68L98 50" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"></path></svg>`,
};
