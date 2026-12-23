import { useOfflineReady } from '../lib/install';
import { BigButton, Panel } from './ui';

export const InstallPanel = ({ onClose }: { onClose: () => void }) => {
  const offlineReady = useOfflineReady();
  return (
    <Panel title="📲 Namesti aplikacijo" note="Ura dobi svojo ikono na zaslonu in dela tudi brez interneta." onClose={onClose}>
      {!window.isSecureContext && (
        <p className="form-message">
          ⚠️ Ta naslov ne uporablja varne povezave (https), zato brskalnik ne dovoli namestitve in uporabe brez interneta.
        </p>
      )}
      <ul>
        <li><strong>iPhone in iPad:</strong> v brskalniku Safari tapni gumb za deljenje in izberi »Dodaj na začetni zaslon«.</li>
        <li><strong>Android:</strong> v meniju brskalnika Chrome (⋮) izberi »Namesti aplikacijo« ali »Dodaj na začetni zaslon«.</li>
        <li><strong>Računalnik:</strong> v brskalniku Edge ali Chrome klikni ikono za namestitev v naslovni vrstici.</li>
      </ul>
      <p>
        <strong>Pozor na iPhonu in iPadu:</strong> nameščena aplikacija ne vidi napredka iz Safarija. Najprej tu
        izberi »Shrani kopijo«, nato v nameščeni aplikaciji »Naloži kopijo«.
      </p>
      {offlineReady && <p>✅ Aplikacija je na tej napravi že pripravljena za delo brez interneta.</p>}
      <BigButton onClick={onClose}>Razumem</BigButton>
    </Panel>
  );
};
