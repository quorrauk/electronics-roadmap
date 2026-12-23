// Units in and out, with tests
#include <cmath>
#include <iostream>
#include <sstream>
#include <string>
using namespace std;

// "4.7k" -> 4700, "100n" -> 1e-7, "2M2" -> 2200000. Gives NAN if it makes no sense.
double parse(const string& text) {
    const string letters = "pnumkMG";
    const double sizes[] = {1e-12, 1e-9, 1e-6, 1e-3, 1e3, 1e6, 1e9};
    size_t at = text.find_first_of(letters);
    double scale = 1;
    string digits = text;
    if (at != string::npos) {
        scale = sizes[letters.find(text[at])];
        string after = text.substr(at + 1);
        if (!after.empty()) {                             // "4k7": the letter is the point
            if (text.find('.') != string::npos) return NAN;
            after = "." + after;
        }
        digits = text.substr(0, at) + after;
    }
    if (digits.empty()) return NAN;
    istringstream in(digits);
    double value;
    char extra;
    if (!(in >> value) || in >> extra) return NAN;        // not a number, or junk after it
    return value * scale;
}

// 4700, "ohm" -> "4.7 kohm"
string show(double value, const string& unit) {
    const string letters[] = {"p", "n", "u", "m", "", "k", "M", "G"};
    int step = 4;                                         // no letter
    double size = fabs(value);
    while (size >= 999.9995 && step < 7) { size /= 1000; step++; }
    while (size > 0 && size < 0.9999995 && step > 0) { size *= 1000; step--; }
    ostringstream out;
    out << (value < 0 ? -size : size) << " " << letters[step] << unit;
    return out.str();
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
