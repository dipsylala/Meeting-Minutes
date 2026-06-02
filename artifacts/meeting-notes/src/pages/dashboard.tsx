import { useMeetings, Meeting } from "@/hooks/use-meetings";
import { Link, useLocation } from "wouter";
import { format, isPast, parseISO } from "date-fns";
import { Plus, Users, CheckCircle2, Circle, Clock, FileText, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { meetings } = useMeetings();
  const [, setLocation] = useLocation();

  const totalMeetings = meetings.length;
  const allActionItems = meetings.flatMap(m => m.actionItems);
  const openActionItems = allActionItems.filter(a => !a.completed).length;

  const sortedMeetings = [...meetings].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-primary mb-2" data-testid="text-dashboard-title">Meetings</h1>
          <p className="text-muted-foreground text-lg" data-testid="text-dashboard-subtitle">
            {totalMeetings} meetings &middot; {openActionItems} open action items
          </p>
        </div>
        <Button onClick={() => setLocation("/meetings/new")} size="lg" className="shrink-0" data-testid="button-new-meeting">
          <Plus className="mr-2 h-5 w-5" />
          New Meeting
        </Button>
      </header>

      {meetings.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-24 px-6 border-2 border-dashed border-border rounded-2xl bg-card"
        >
          <div className="w-16 h-16 bg-secondary text-primary rounded-full flex items-center justify-center mx-auto mb-6">
            <FileText className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-semibold mb-2" data-testid="text-empty-title">Your workspace is empty</h2>
          <p className="text-muted-foreground max-w-sm mx-auto mb-8" data-testid="text-empty-desc">
            Capture agendas, track decisions, and follow up on action items. Everything in one crisp notebook.
          </p>
          <Button onClick={() => setLocation("/meetings/new")} size="lg" variant="outline" data-testid="button-create-first">
            Create your first meeting
          </Button>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {sortedMeetings.map((meeting, index) => {
            const openTasks = meeting.actionItems.filter(t => !t.completed).length;
            const completedTasks = meeting.actionItems.filter(t => t.completed).length;
            
            return (
              <motion.div 
                key={meeting.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link href={`/meetings/${meeting.id}`}>
                  <Card className="group relative overflow-hidden transition-all duration-200 hover:shadow-md hover:border-primary/30 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer" data-testid={`card-meeting-${meeting.id}`}>
                    <div className="absolute inset-y-0 left-0 w-1 bg-primary/0 group-hover:bg-primary transition-colors" />
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-sm font-medium text-muted-foreground bg-secondary px-2.5 py-1 rounded-full" data-testid={`text-meeting-date-${meeting.id}`}>
                          {format(new Date(meeting.date), "MMM d, yyyy")}
                        </span>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Users className="w-4 h-4 mr-1.5 opacity-70" />
                          <span data-testid={`text-meeting-attendees-${meeting.id}`}>{meeting.attendees.length}</span>
                        </div>
                      </div>
                      <h3 className="text-xl font-semibold text-card-foreground group-hover:text-primary transition-colors truncate" data-testid={`text-meeting-title-${meeting.id}`}>
                        {meeting.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-6 shrink-0">
                      <div className="flex items-center gap-4 text-sm" data-testid={`text-meeting-tasks-${meeting.id}`}>
                        {openTasks > 0 && (
                          <div className="flex items-center text-amber-600 font-medium bg-amber-50 dark:bg-amber-500/10 px-2 py-1 rounded-md">
                            <Circle className="w-4 h-4 mr-1.5" />
                            {openTasks} open
                          </div>
                        )}
                        {completedTasks > 0 && openTasks === 0 && (
                          <div className="flex items-center text-primary font-medium">
                            <CheckCircle2 className="w-4 h-4 mr-1.5" />
                            Done
                          </div>
                        )}
                      </div>
                      <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors shrink-0">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
