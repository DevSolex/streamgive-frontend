import { getTranslations } from 'next-intl/server';

import { RouteLoading } from '@/components/common/RouteLoading';

export default async function NgoAdminLoading() {
  const t = await getTranslations('RouteLoading');
  return <RouteLoading title={t('ngoAdmin')} />;
}
