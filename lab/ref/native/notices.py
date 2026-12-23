# Stands where a desktop shows notices, on the message bus of a test, and writes each as a line of JSON.
import json
import sys

from gi.repository import Gio, GLib

XML = """<node><interface name="org.freedesktop.Notifications">
<method name="Notify"><arg type="s" direction="in"/><arg type="u" direction="in"/><arg type="s" direction="in"/><arg type="s" direction="in"/><arg type="s" direction="in"/><arg type="as" direction="in"/><arg type="a{sv}" direction="in"/><arg type="i" direction="in"/><arg type="u" direction="out"/></method>
<method name="GetServerInformation"><arg type="s" direction="out"/><arg type="s" direction="out"/><arg type="s" direction="out"/><arg type="s" direction="out"/></method>
<method name="GetCapabilities"><arg type="as" direction="out"/></method>
</interface></node>"""


def called(_bus, _who, _path, _interface, method, given, answer):
    if method == "Notify":
        name, _old, _icon, title, text, *_ = given.unpack()
        print(json.dumps({"app": name, "title": title, "text": text}), flush=True)
        answer.return_value(GLib.Variant("(u)", (1,)))
    elif method == "GetServerInformation":
        answer.return_value(GLib.Variant("(ssss)", ("test", "vampi", "1", "1.2")))
    else:
        answer.return_value(GLib.Variant("(as)", (["body"],)))


bus = Gio.bus_get_sync(Gio.BusType.SESSION)
bus.register_object("/org/freedesktop/Notifications", Gio.DBusNodeInfo.new_for_xml(XML).interfaces[0], called)
Gio.bus_own_name_on_connection(bus, "org.freedesktop.Notifications", Gio.BusNameOwnerFlags.NONE, None, lambda *_: sys.exit(1))
GLib.MainLoop().run()
