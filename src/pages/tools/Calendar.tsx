import React from "react";
import Shell from "../../layout/Shell";

export default function ToolsCalendar() {
  return (
    <>
      <div className="px-6 py-6">
        <h1 className="text-xl font-semibold">Tools Calendar</h1>
        <p className="mt-2 text-gray-600">API Connection pending (WIP)</p>
        {/* TODO(API):
           - Connect to Google/Microsoft calendar
           - Show role-aware project bookings
        */}
      </div>
    </>
  );
}
