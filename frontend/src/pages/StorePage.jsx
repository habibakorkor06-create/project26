import { useParams, Link } from 'react-router-dom';
import StoreReviews from '../components/StoreReviews';

export default function StorePage() {
  const { storeId } = useParams();
  return (
    <main style={{ maxWidth: 700, margin: '0 auto', padding: '1rem' }}>
      <Link to="/browse">← Back to browse</Link>
      <StoreReviews storeId={storeId} />
    </main>
  );
}
