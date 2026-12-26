# Shared helpers for the lab pages of Years 3 and 4 of the degree syllabus.
from b.common import *
from b.g7_degree import done, why, UNO, BOARD, METER, upload_first, lt_run, ADD_TRACE, CURSOR, LT_INSTALL
from b.g7_degree_maths import py_run
from b.g7_degree_y2_fields import ESP_SETUP, xiao_wokwi

PC = ('💻 A browser, or Python 3', 'Nothing to install.', 'Where the program runs.', '1', '£0')
SPICE = ('💻 LTspice on a computer', 'Free.', 'Where the circuit runs.', '1', '£0')
XIAO = ('📡 XIAO ESP32-S3 with its antenna', 'With pins soldered on.', 'Runs the program.', '1', '£7')

def answer(body, title='Check your answer'): return f'<details class="sc-why"><summary>{title}</summary>{body}</details>'
def finished(name, label='Show me the finished program'):
    return answer('<p>Try for at least twenty minutes first.</p>' + codebox(f'🐍 {name} (finished)' if name.endswith('.py') else f'⌨️ {name} (finished)', src(name)), label)
def P(text): return f'<p>{text}</p>'

def maker(builds, module, name, year=3):
    """B(...) adds one lab page that belongs to one unit of a module."""
    def B(id, title, unit, lede, does, time, partA, sim, why, predict, parts, partB, real, safety, more, challenges):
        d = dict(id=id, title=title, meta=f'🎓 Year {year} · {name}, unit {unit}', lede=lede, does=does,
                 howto_note=f'Lab for <a href="degree.html#{module}{unit}">{name}, unit {unit}</a>. Time: {time}',
                 partA=partA, sim=dict(kind='steps', steps=sim), why=why, predict=predict, parts=parts, safety=safety, more=more, challenges=challenges)
        if real: d.update(partB=partB, real=real)
        builds.append(d)
    return B
