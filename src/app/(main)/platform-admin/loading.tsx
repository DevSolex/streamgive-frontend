import { getTranslations } from 'next-intl/server';

import { RouteLoading } from '@/components/common/RouteLoading';

export default async function PlatformAdminLoading() {
  const t = await getTranslations('RouteLoading');
  return <RouteLoading title={t('platformAdmin')} />;
}
