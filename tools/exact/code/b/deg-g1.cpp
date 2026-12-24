// LED resistor calculator that checks its input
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
    if (milliamps <= 0) {
        cout << "\nThe current must be more than 0.\n";
        return 1;
    }
    if (supply <= forward) {
        cout << "\nThe LED won't light: the supply must be higher than the LED voltage.\n";
        return 1;
    }

    double ohms = (supply - forward) / (milliamps / 1000);
    double watts = (supply - forward) * (milliamps / 1000);
    cout << "\nExactly: " << ohms << " ohms, " << watts * 1000 << " mW\n";

    const double e12[] = {1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2};
    double pick = 0;
    for (double decade = 1; decade <= 1e6 && pick == 0; decade *= 10) {
        for (double v : e12) {
            if (v * decade >= ohms * 0.9999) {     // a hair of slack for rounding
                pick = v * decade;
                break;
            }
        }
    }
    if (pick == 0) {
        cout << "That's more than any resistor in the E12 range.\n";
        return 1;
    }
    double real = (supply - forward) / pick * 1000;
    cout << "Buy: " << pick << " ohms, which gives " << real << " mA\n";
    if (watts > 0.125) cout << "Use a bigger one than 1/4 W: it would run hot.\n";
    return 0;
}
