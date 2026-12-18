import { useEffect, useState } from 'react';
import { VehicleCatalogView } from '../components/vehicles/VehicleCatalogView';
import { fetchVehiclesFromApi, getVehiclesByCondition } from '../services/vehicleService';
import type { VehicleRecord } from '../types/vehicle';

export function NewCarsPage() {
  const [newVehicles, setNewVehicles] = useState<VehicleRecord[]>(() =>
    getVehiclesByCondition('new')
  );

  useEffect(() => {
    let active = true;
    fetchVehiclesFromApi('new').then((items) => {
      if (active && items.length > 0) setNewVehicles(items);
    });
    return () => {
      active = false;
    };
  }, []);

  const featured = newVehicles.filter((v) => v.featured);
  const bestSelling = newVehicles.filter((v) => v.bestSellerDemo);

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
