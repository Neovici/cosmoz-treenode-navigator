---
'@neovici/cosmoz-treenode-navigator': patch
---

Keep `opened` in sync when the browser closes the node picker's dialog without an Escape key press, as the back button on mobile does. The dialog closed but `opened` stayed `true`, so the button couldn't open it again. With another dialog on top of the node picker, Escape now closes that one first instead of the node picker below it.
