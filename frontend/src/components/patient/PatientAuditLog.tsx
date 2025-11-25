import React from "react";
import { AuditEntry } from "@/types/patient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface PatientAuditLogProps {
  auditLog: AuditEntry[];
}

const PatientAuditLog: React.FC<PatientAuditLogProps> = ({ auditLog }) => {
  if (!auditLog || auditLog.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Audit Log</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No audit entries found for this patient.</p>
        </CardContent>
      </Card>
    );
  }

  // Sort log by timestamp in descending order
  const sortedLog = [...auditLog].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <Card>
      <CardHeader>
        <CardTitle>Audit Log</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sortedLog.map((entry, index) => (
            <React.Fragment key={index}>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{entry.user}</span>
                  <span className="text-sm text-muted-foreground">
                    {new Date(entry.timestamp).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground md:text-right">{entry.action}</p>
              </div>
              {entry.details && (
                <p className="text-sm text-muted-foreground italic mt-1 md:mt-0">{entry.details}</p>
              )}
              {index < sortedLog.length - 1 && <Separator className="my-2" />}
            </React.Fragment>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default PatientAuditLog;