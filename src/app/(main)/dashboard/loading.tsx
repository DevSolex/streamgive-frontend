import { getTranslations } from 'next-intl/server';

import { RouteLoading } from '@/components/common/RouteLoading';

export default async function DashboardLoading() {
  const t = await getTranslations('RouteLoading');
  return <RouteLoading title={t('dashboard')} />;
}
