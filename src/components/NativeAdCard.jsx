import { buildAdInventory } from '../data/utilityFeatures';
import './AppMonetization.css';

export default function NativeAdCard() {
  const native = buildAdInventory().native;

  return (
    <article className="app-native-ad" aria-label="Sponsored content">
      <small>{native.tag}</small>
      <strong>{native.title}</strong>
      <p>{native.body}</p>
    </article>
  );
}
