// LED resistor calculator. Finish the four TODOs.
#include <iostream>
#include <string>
using namespace std;

int main() {
    double supply, forward, milliamps;
    cout << "Supply volts, LED volts, current in mA (such as 5 2 10): ";
    if (!(cin >> supply >> forward >> milliamps)) {
        cout << "\nThose aren't three numbers.\n";
        return 1;                       // anything but 0 means "it went wrong"
    }

    // TODO 1: stop with a message if the current isn't more than 0.
    // TODO 2: stop with a message if the supply isn't higher than the LED voltage.

    double ohms = 0;                    // TODO 3: Ohm's law. Mind the milli.
    double watts = 0;                   // the heat in the resistor, in watts
    cout << "\nExactly: " << ohms << " ohms, " << watts * 1000 << " mW\n";

    // TODO 4: find the next E12 value that's at least this big.
    // Hint: an outer loop over 1, 10, 100... and an inner loop over e12.
    const double e12[] = {1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2};

    return 0;
}
