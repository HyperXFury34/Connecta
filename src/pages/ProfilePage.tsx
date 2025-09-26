import RealtorUniversalForm from "@/components/RealtorUniversalForm";

export default function ProfilePage() {
  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-semibold mb-4">Work with Allen</h1>
      {/* REMOVE old <ScheduleConsult /> block and add the universal form */}
      <RealtorUniversalForm schedulerUrl="/book" />
    </div>
  );
}
