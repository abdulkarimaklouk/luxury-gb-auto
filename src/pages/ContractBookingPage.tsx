import { BookingFlow } from '../components/booking/BookingFlow';

interface ContractBookingPageProps {
  defaultCustomerName?: string;
  defaultCustomerPhone?: string;
  defaultCustomerEmail?: string;
}

export function ContractBookingPage(props: ContractBookingPageProps) {
  return <BookingFlow purpose="contract" {...props} />;
}
