'use client';

import { Copy } from 'lucide-react';
import { toast } from 'sonner';
import { Panel } from '@/components/common/Panel';
import { Button } from '@/components/ui/button';
import { bookmarkCode } from '@/lib/saved-page';

/** Sets up the bookmark that saves a job from any site. Phones have no bookmarks bar. */
export function SaveButtonPanel() {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(bookmarkCode(window.location.origin));
      toast.success('Copied. Make a new bookmark and paste this as its address.');
    } catch {
      toast.error('Could not copy. Drag the button instead.');
    }
  };

  return (
    <div id="save-button" className="hidden scroll-mt-8 md:block">
      <Panel title="Save from any site">
        <div className="grid gap-5">
          <p className="text-muted-foreground max-w-prose">
            Put this button in your browser once. Then save jobs from LinkedIn, JobsDB, Indeed or a
            company&apos;s own site without copying and pasting.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild>
              <a
                draggable
                className="cursor-grab"
                // React removes "javascript:" links, and here the link is the whole point.
                ref={(link) => link?.setAttribute('href', bookmarkCode(window.location.origin))}
                onClick={(event) => {
                  event.preventDefault();
                  toast.info('Drag this button up to your bookmarks bar.');
                }}
              >
                Save to JobPilot
              </a>
            </Button>
            <Button variant="ghost" onClick={() => void copy()}>
              <Copy aria-hidden /> Copy it instead
            </Button>
          </div>
          <ol className="text-muted-foreground marker:text-foreground grid max-w-prose list-decimal gap-2 pl-5">
            <li>
              Drag the button to your bookmarks bar. If the bar is hidden, press{' '}
              <kbd className="text-foreground font-sans">Ctrl+Shift+B</kbd>, or{' '}
              <kbd className="text-foreground font-sans">⌘+Shift+B</kbd> on a Mac.
            </li>
            <li>Open a job on any site and select its text with the mouse.</li>
            <li>Click the bookmark. This form opens with the job filled in.</li>
          </ol>
        </div>
      </Panel>
    </div>
  );
}
