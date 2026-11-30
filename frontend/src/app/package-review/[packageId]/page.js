import PackageReview from "../../../components/planner/PackageReview";

export const metadata = { title: "Review your Ghumzo package" };

export default async function PackageReviewPage({ params }) {
  const { packageId } = await params;
  return <PackageReview packageId={packageId} />;
}
