// Units in and out, with tests written first. Make all the tests pass.
#include <cmath>
#include <iostream>
#include <string>
using namespace std;

// "4.7k" -> 4700, "100n" -> 1e-7, "2M2" -> 2200000. Gives NAN if it makes no sense.
double parse(const string& text) {
    return NAN;                       // TODO: your code
}

// 4700, "ohm" -> "4.7 kohm"
string show(double value, const string& unit) {
    return "";                        // TODO: your code
}

int failed = 0;

void check(const string& name, bool ok) {
    cout << (ok ? "ok    " : "FAIL  ") << name << "\n";
    if (!ok) failed++;
}

bool close(double a, double b) { return fabs(a - b) <= 1e-9 * fabs(b); }

int main() {
    check("plain number",        close(parse("330"), 330));
    check("kilo",                close(parse("4.7k"), 4700));
    check("nano",                close(parse("100n"), 100e-9));
    check("micro as u",          close(parse("22u"), 22e-6));
    check("m is milli",          close(parse("5m"), 5e-3));
    check("M is mega",           close(parse("1M"), 1e6));
    check("letter as the point", close(parse("2M2"), 2.2e6));
    check("4k7",                 close(parse("4k7"), 4700));
    check("negative",            close(parse("-3.3"), -3.3));
    check("empty is refused",    isnan(parse("")));
    check("words are refused",   isnan(parse("hello")));
    check("junk at the end",     isnan(parse("10kz")));
    check("two points",          isnan(parse("1.2k3")));
    check("show kilo",           show(4700, "ohm") == "4.7 kohm");
    check("show nano",           show(100e-9, "F") == "100 nF");
    check("show plain",          show(330, "ohm") == "330 ohm");
    check("show zero",           show(0, "V") == "0 V");
    check("show negative milli", show(-0.005, "A") == "-5 mA");
    cout << (failed ? to_string(failed) + " failed\n" : "All 18 tests pass.\n");
    return failed;
}
