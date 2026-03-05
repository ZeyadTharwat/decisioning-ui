import Admin from "@/app/components/Admin";
export default async function Page({
  params,
}: {
  params: Promise<{ siteId: string }>;
}) {
  const { siteId } = await params;

  return <Admin siteId={siteId} />;
}