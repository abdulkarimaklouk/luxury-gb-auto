import { BookingFlow } from '../components/booking/BookingFlow';

interface InspectionBookingPageProps {
  defaultCustomerName?: string;
  defaultCustomerPhone?: string;
  defaultCustomerEmail?: string;
}

export function InspectionBookingPage(props: InspectionBookingPageProps) {
  return <BookingFlow purpose="inspection" {...props} />;
}
