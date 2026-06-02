import { useState } from "react";
import { useLocation } from "wouter";
import { useMeetings } from "@/hooks/use-meetings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Plus, X } from "lucide-react";
import { format } from "date-fns";

export default function NewMeeting() {
  const [, setLocation] = useLocation();
  const { addMeeting } = useMeetings();

  const [title, setTitle] = useState("");
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [attendeeInput, setAttendeeInput] = useState("");
  const [attendees, setAttendees] = useState<string[]>([]);

  const handleAddAttendee = (e: React.KeyboardEvent | React.FocusEvent) => {
    if ('key' in e && e.key !== 'Enter' && e.key !== ',') return;
    e.preventDefault();
    
    const val = attendeeInput.trim().replace(/,$/, '');
    if (val && !attendees.includes(val)) {
      setAttendees([...attendees, val]);
    }
    setAttendeeInput("");
  };

  const removeAttendee = (attendee: string) => {
    setAttendees(attendees.filter(a => a !== attendee));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // flush remaining attendee input
    let finalAttendees = [...attendees];
    if (attendeeInput.trim()) {
      finalAttendees.push(attendeeInput.trim().replace(/,$/, ''));
    }

    const id = addMeeting({
      title: title.trim(),
      date,
      attendees: finalAttendees
    });

    setLocation(`/meetings/${id}`);
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-6">
      <Button 
        variant="ghost" 
        className="mb-8 pl-0 hover:bg-transparent text-muted-foreground hover:text-foreground"
        onClick={() => setLocation("/")}
        data-testid="button-back"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Dashboard
      </Button>

      <Card className="p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-primary mb-8" data-testid="text-new-meeting-title">Prepare Meeting</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title" className="text-base font-medium">Meeting Title</Label>
            <Input 
              id="title" 
              autoFocus
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              placeholder="e.g. Q3 Product Roadmap Sync"
              className="text-lg py-6"
              required
              data-testid="input-meeting-title"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date" className="text-base font-medium">Date</Label>
            <Input 
              id="date" 
              type="date" 
              value={date} 
              onChange={(e) => setDate(e.target.value)} 
              className="w-full md:w-1/2 py-6 text-lg"
              required
              data-testid="input-meeting-date"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="attendees" className="text-base font-medium">Attendees</Label>
            <div className="flex flex-wrap gap-2 mb-3">
              {attendees.map(attendee => (
                <span 
                  key={attendee} 
                  className="bg-secondary text-secondary-foreground px-3 py-1.5 rounded-full text-sm flex items-center gap-1.5 font-medium"
                  data-testid={`badge-attendee-${attendee}`}
                >
                  {attendee}
                  <button 
                    type="button" 
                    onClick={() => removeAttendee(attendee)}
                    className="text-muted-foreground hover:text-destructive transition-colors focus:outline-none"
                    aria-label={`Remove ${attendee}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
            <Input 
              id="attendees" 
              value={attendeeInput} 
              onChange={(e) => setAttendeeInput(e.target.value)}
              onKeyDown={handleAddAttendee}
              onBlur={handleAddAttendee}
              placeholder="Type name and press Enter or comma"
              className="py-6"
              data-testid="input-meeting-attendees"
            />
          </div>

          <div className="pt-6 border-t border-border mt-8 flex justify-end">
            <Button type="submit" size="lg" disabled={!title.trim()} data-testid="button-submit-meeting">
              Create Notebook
              <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
