// Circuit solver: reads a parts list, finds the voltage at every node. Finish the two TODOs.
#include <cmath>
#include <iostream>
#include <map>
#include <sstream>
#include <stdexcept>
#include <string>
#include <vector>
using namespace std;

// One part a line: name, node, node, value. R = ohms, I = amps from the first node to the second,
// V = volts from + to -. Node 0 is ground.
const string CIRCUIT = R"(
V1 in  0   9
R1 in  a   1000
R2 a   0   2200
R3 a   b   4700
R4 b   0   3300
)";

struct Part { string name, plus, minus; double value; };

vector<Part> read(const string& text) {
    vector<Part> parts;
    istringstream lines(text);
    string line;
    while (getline(lines, line)) {
        istringstream words(line);
        Part p;
        if (!(words >> p.name)) continue;                       // an empty line
        if (!(words >> p.plus >> p.minus >> p.value))
            throw runtime_error("I can't read this line: " + line);
        parts.push_back(p);
    }
    return parts;
}

// Gaussian elimination: each row is one equation, with its answer in the last column.
vector<double> solve(vector<vector<double>> m) {
    int n = m.size();
    // TODO 1: for each column c
    //   - find the row from c downwards with the biggest number in column c, and swap it up
    //   - if that number is nearly 0, throw runtime_error("No single answer")
    //   - take the right multiple of row c away from every OTHER row, so that column c becomes 0 there
    vector<double> x(n);
    for (int r = 0; r < n; r++) x[r] = m[r][n] / m[r][r];
    return x;
}

int main() {
    try {
        vector<Part> parts = read(CIRCUIT);
        map<string, int> row;                                   // node name -> which unknown
        int sources = 0;
        for (const Part& p : parts) {
            for (const string& node : {p.plus, p.minus})
                if (node != "0" && !row.count(node)) { int next = row.size(); row[node] = next; }
            if (p.name[0] == 'V') sources++;
        }
        int nodes = row.size(), n = nodes + sources, extra = nodes;
        vector<vector<double>> m(n, vector<double>(n + 1, 0));
        auto add = [&](const string& a, int c, double v) { if (a != "0") m[row[a]][c] += v; };

        for (const Part& p : parts) {
            char kind = p.name[0];
            if (kind == 'R') {                                  // current = conductance x difference
                double g = 1 / p.value;
                // TODO 2: four entries: +g where each node meets itself, -g where they meet each other
            } else if (kind == 'I') {
                add(p.plus, n, -p.value);
                add(p.minus, n, p.value);
            } else if (kind == 'V') {                           // its current is one more unknown
                add(p.plus, extra, 1);
                add(p.minus, extra, -1);
                if (p.plus != "0")  m[extra][row[p.plus]] = 1;
                if (p.minus != "0") m[extra][row[p.minus]] = -1;
                m[extra][n] = p.value;
                extra++;
            } else throw runtime_error("Unknown part: " + p.name);
        }

        vector<double> x = solve(m);
        for (auto& [node, r] : row) cout << "V(" << node << ") = " << x[r] << " V\n";
        extra = nodes;
        for (const Part& p : parts)
            if (p.name[0] == 'V') cout << p.name << " supplies " << -x[extra++] * 1000 << " mA\n";
    } catch (const exception& e) {
        cout << "Problem: " << e.what() << "\n";
        return 1;
    }
}
