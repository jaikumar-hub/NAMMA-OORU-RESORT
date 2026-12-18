import { useSearchParams } from 'react-router-dom';
import ResortBrowser from '../../components/ResortBrowser';

export default function ResortListingPage() {
  const [params] = useSearchParams();
  return (
    <ResortBrowser
      title="Explore Luxury Resorts"
      subtitle="Handpicked sanctuaries across Munnar, Kumarakom, Coorg, Pondicherry, Ooty & Kabini."
      initialFilters={{
        location: params.get('location') || '',
        sortBy: params.get('sortBy') || 'popularity'
      }}
    />
  );
}
