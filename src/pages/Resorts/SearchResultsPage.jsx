import { useSearchParams } from 'react-router-dom';
import ResortBrowser from '../../components/ResortBrowser';

export default function SearchResultsPage() {
  const [params] = useSearchParams();
  const location = params.get('location') || '';
  const checkIn = params.get('checkIn') || '';
  const checkOut = params.get('checkOut') || '';
  const guests = Number(params.get('guests') || 2);
  const rooms = Number(params.get('rooms') || 1);

  return (
    <ResortBrowser
      title={location ? `Resorts in "${location}"` : 'Available Luxury Resorts'}
      subtitle={
        checkIn && checkOut
          ? `Showing available retreats for ${checkIn} to ${checkOut} • ${guests} Guests, ${rooms} Room(s)`
          : 'Filter by price, resort style, and guest rating to find your ideal sanctuary.'
      }
      initialFilters={{ location, checkIn, checkOut, guests, rooms }}
    />
  );
}
