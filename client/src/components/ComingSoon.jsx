import PageHeader from "./PageHeader";

// Temporary placeholder for pages that are built in a later stage
export default function ComingSoon({ title, subtitle, icon: Icon, stage }) {
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <div className="card placeholder-card">
        <div className="placeholder-icon"><Icon size={26} /></div>
        <h3>{title} is coming in {stage}</h3>
        <p>The layout, navigation and theme are ready. This page&apos;s content is built in {stage}.</p>
      </div>
    </>
  );
}