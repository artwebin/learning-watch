import { promptInstall, useCanPrompt, useOfflineReady } from '../lib/install';
import { BigButton, Panel } from './ui';

export const InstallPanel = ({ onClose }: { onClose: () => void }) => {
  const offlineReady = useOfflineReady();
  const canPrompt = useCanPrompt(); // may turn true while the panel is open: Chrome waits about half a minute
  return (
    <Panel title="📲 Namesti aplikacijo" note="Ura dobi svojo ikono na zaslonu in dela tudi brez interneta." onClose={onClose}>
      {!window.isSecureContext && (
        <p className="form-message">
          ⚠️ Ta naslov ne uporablja varne povezave (https), zato brskalnik ne dovoli namestitve in uporabe brez interneta.
        </p>
      )}
      {canPrompt && <BigButton onClick={() => promptInstall()}>Namesti zdaj</BigButton>}
      <ul>
        <li><strong>iPhone in iPad:</strong> v brskalniku Safari ali Chrome tapni gumb za deljenje (v Chromu je desno v naslovni vrstici) in izberi »Dodaj na začetni zaslon«. Če možnosti ne vidiš, se pomakni nižje po seznamu.</li>
        <li><strong>Android:</strong> v brskalniku Chrome odpri meni (⋮), se pomakni nižje in izberi možnost za namestitev in ustvarjanje bližnjice. V starejših različicah se imenuje »Dodaj na začetni zaslon« ali »Namesti aplikacijo«.</li>
        <li><strong>Računalnik:</strong> v brskalniku Edge ali Chrome klikni ikono za namestitev v naslovni vrstici.</li>
      </ul>
      <p>Če možnosti ni, preveri, da stran ni odprta v zasebnem oknu ali znotraj druge aplikacije (na primer Messenger ali Viber).</p>
      <p>
        <strong>Pozor na iPhonu in iPadu:</strong> nameščena aplikacija ne vidi napredka iz brskalnika. Najprej tu
        izberi »Shrani kopijo«, nato v nameščeni aplikaciji »Naloži kopijo«.
      </p>
      {offlineReady && <p>✅ Aplikacija je na tej napravi že pripravljena za delo brez interneta.</p>}
      <BigButton onClick={onClose}>Razumem</BigButton>
    </Panel>
  );
};
