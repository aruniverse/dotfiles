-- MX Master: in Logi Options+, map each button/gesture to the keystroke below.
-- Chord = ctrl+alt+shift+<key> so nothing else collides.
local M = "ctrl+alt+shift+"
rex.bind(M.."1", "pane.focus.left")
rex.bind(M.."2", "pane.focus.right")
rex.bind(M.."3", "client.tab.previous")
rex.bind(M.."4", "client.tab.next")
rex.bind(M.."5", "pane.zoom")
rex.bind(M.."6", "pane.split.auto")
rex.bind(M.."7", "pane.close")
rex.bind(M.."8", "client.palette.toggle")
rex.bind(M.."9", "session.next")
