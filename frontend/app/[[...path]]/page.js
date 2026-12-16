import GuideApp from '../../components/GuideApp';

export const dynamic = 'force-dynamic';
export default async function Page({ params, searchParams }) {
  const { path } = await params;
  const query = await searchParams;
  return <GuideApp path={path?.length ? '/' + path.join('/') + '/' : '/'} initialQuery={typeof query.q === 'string' ? query.q : ''} />;
}
