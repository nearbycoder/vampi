# How the Mac download looks when it is opened, for dmgbuild: scripts/desktop.sh runs it. The picture is assets/dmg/background.html.
app = defines["app"]
format = "UDZO"
filesystem = "HFS+"
files = [app]
symlinks = {"Applications": "/Applications"}
# No hide_extensions: it writes on the app after it was signed, and the signature no longer holds.
icon = app + "/Contents/Resources/Vampi.icns"
background = "assets/dmg/background.png"
# The bar of the window is part of its height.
window_rect = ((240, 200), (660, 448))
default_view = "icon-view"
show_status_bar = show_tab_view = show_toolbar = show_pathbar = show_sidebar = False
icon_size = 128
text_size = 13
icon_locations = {"Vampi.app": (180, 200), "Applications": (480, 200)}
