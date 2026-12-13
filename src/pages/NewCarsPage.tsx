import { VehicleCatalogView } from '../components/vehicles/VehicleCatalogView';
import {
  getBestSellingVehicles,
  getFeaturedVehicles,
  getVehiclesByCondition,
} from '../services/vehicleService';

export function NewCarsPage() {
  const newVehicles = getVehiclesByCondition('new');
  const featured = getFeaturedVehicles('new');
  const bestSelling = getBestSellingVehicles('new');

  return (
    <VehicleCatalogView
      mode="new"
      vehicles={newVehicles}
      featuredVehicles={featured}
      bestSellingVehicles={bestSelling}
      eyebrow="معرض الزيرو — Brand New"
      title="السيارات الجديدة"
      subtitle="استكشف أحدث الطرازات الجديدة كلياً مع مقارنة واضحة للفئات والأسعار الاسترشادية وحجز فوري للمعاينة أو التعاقد."
      disclaimerText="السيارات الجديدة والأسعار الظاهرة في هذه الصفحة معروضة كبيانات توضيحية للمعرض الرقمي — يُرجى تأكيد التوافر والأسعار اليومية مباشرة مع فريق المبيعات."
    />
  );
}
