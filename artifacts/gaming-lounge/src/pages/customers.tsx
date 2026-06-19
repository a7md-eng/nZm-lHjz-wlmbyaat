import { useLanguage } from "@/components/language-provider";
import { useListCustomers } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function Customers() {
  const { t } = useLanguage();
  const { data: customers, isLoading } = useListCustomers();

  return (
    <div className="p-6 space-y-6 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground tracking-tight">{t("nav.customers")}</h1>
        <Button>
          <Plus className="mr-2 w-4 h-4" />
          Add Customer
        </Button>
      </div>

      <Card className="flex-1 bg-card border-border shadow-sm overflow-hidden flex flex-col">
        <CardHeader className="border-b border-border py-4 px-6">
          <CardTitle>Customer Directory</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-y-auto flex-1">
          {isLoading ? (
            <div className="p-6 space-y-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : (
            <div className="divide-y divide-border">
              {customers?.map(cust => (
                <div key={cust.id} className="p-4 flex items-center justify-between hover:bg-secondary/50">
                  <div>
                    <div className="font-bold text-lg">{cust.name}</div>
                    <div className="text-muted-foreground text-sm">{cust.phone || 'No phone'}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-primary">Spent: {cust.totalSpent} SYP</div>
                    <div className="text-sm">Sessions: {cust.totalSessions}</div>
                  </div>
                </div>
              ))}
              {(!customers || customers.length === 0) && (
                <div className="p-8 text-center text-muted-foreground">
                  No customers found.
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
