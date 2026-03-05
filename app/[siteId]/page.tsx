import SiteLanding from "../components/SiteLanding";

export default async function SiteData({
  params,
}: {
  params: Promise<{ siteId: string }>;
}) {
  const { siteId } = await params;

  return <SiteLanding siteId={siteId} />;
}