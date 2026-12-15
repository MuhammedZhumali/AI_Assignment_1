import java.awt.*;
import java.io.*;
import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.List;
import javax.swing.*;
import javax.swing.table.DefaultTableModel;

/** A standalone simulation of selection after classification. Run with JDK 21. */
public class TelemetryDemo {
    record Reading(int index, long time, String name, int bytes, double score, boolean criticalAnomaly) {}
    record Plan(double score, BigInteger mask) {
        boolean beats(Plan other) {
            return other == null || score > other.score ||
                    (score == other.score && mask.compareTo(other.mask) > 0);
        }
    }
    record Result(Set<Integer> indices, boolean overflow) {}
    static final Comparator<Reading> ORDER = Comparator.comparingLong(Reading::time)
            .thenComparing(Reading::name).thenComparingInt(Reading::index);

    static Result latest(List<Reading> rows, int budget) {
        Set<Integer> chosen = new TreeSet<>();
        var newest = Comparator.comparingLong(Reading::time).reversed().thenComparingInt(Reading::index);
        for (Reading row : rows.stream().sorted(newest).toList()) {
            if (row.bytes <= budget) {
                chosen.add(row.index);
                budget -= row.bytes;
            }
        }
        return new Result(chosen, false);
    }

    static Result priority(List<Reading> rows, int budget) {
        Set<Integer> chosen = new TreeSet<>();
        boolean overflow = false;
        var criticalOrder = Comparator.comparingDouble(Reading::score).reversed().thenComparing(ORDER);
        for (Reading row : rows.stream().filter(Reading::criticalAnomaly).sorted(criticalOrder).toList()) {
            if (row.bytes > budget) {
                overflow = true;
                continue;
            }
            chosen.add(row.index);
            budget -= row.bytes;
        }

        var regular = rows.stream().filter(r -> !r.criticalAnomaly).sorted(ORDER).toList();
        // One best plan per exact byte count. Earlier readings occupy higher bits.
        Map<Integer, Plan> states = new HashMap<>();
        Plan best = new Plan(0, BigInteger.ZERO);
        states.put(0, best);
        for (int i = 0; i < regular.size(); i++) {
            Reading row = regular.get(i);
            var next = new HashMap<>(states);
            for (var entry : states.entrySet()) {
                if (row.bytes > budget - entry.getKey()) continue;
                int used = entry.getKey() + row.bytes;
                Plan old = entry.getValue();
                Plan proposal = new Plan(old.score + row.score, old.mask.setBit(regular.size() - 1 - i));
                if (proposal.beats(next.get(used))) next.put(used, proposal);
                if (proposal.beats(best)) best = proposal;
            }
            states = next;
        }
        for (int i = 0; i < regular.size(); i++) {
            if (best.mask.testBit(regular.size() - 1 - i)) chosen.add(regular.get(i).index);
        }
        return new Result(chosen, overflow);
    }

    static List<Reading> demoRows(boolean extra) {
        var rows = new ArrayList<>(List.of(
                new Reading(0, 3, "thermal", 14, 6, false),
                new Reading(1, 2, "voltage", 8, 4, false),
                new Reading(2, 1, "current", 6, 3, false)));
        if (extra) rows.add(new Reading(3, 0, "critical_voltage", 8, 3, true));
        return rows;
    }

    static String summary(String name, List<Reading> rows, Result result, int budget) {
        var sent = rows.stream().filter(r -> result.indices.contains(r.index)).toList();
        int bytes = sent.stream().mapToInt(Reading::bytes).sum();
        double score = sent.stream().mapToDouble(Reading::score).sum();
        return "%s     %d / %d байт     Баллы: %.0f".formatted(name, bytes, budget, score);
    }

    static JPanel createPanel() {
        JPanel panel = new JPanel(new BorderLayout(10, 16));
        panel.setBorder(BorderFactory.createEmptyBorder(22, 24, 22, 24));
        JPanel controls = new JPanel(new GridLayout(3, 1));
        JLabel title = new JLabel();
        title.setFont(title.getFont().deriveFont(Font.BOLD, 21f));
        JSlider slider = new JSlider(0, 36, 14);
        slider.setMajorTickSpacing(6);
        slider.setPaintLabels(true);
        slider.setPaintTicks(true);
        JCheckBox extra = new JCheckBox("Добавить критическую аномалию напряжения (8 байт)");
        controls.add(title);
        controls.add(slider);
        controls.add(extra);
        panel.add(controls, BorderLayout.NORTH);
        var model = new DefaultTableModel(new String[]{"Параметр","Байт","Баллы","По времени","По приоритету"}, 0);
        JTable table = new JTable(model);
        table.setDefaultEditor(Object.class, null);
        table.setRowHeight(34);
        table.getTableHeader().setReorderingAllowed(false);
        table.setPreferredScrollableViewportSize(new Dimension(730, 136));
        panel.add(new JScrollPane(table), BorderLayout.CENTER);
        JPanel totals = new JPanel(new GridLayout(3, 1, 0, 7));
        JLabel baseline = new JLabel(), optimized = new JLabel(), flag = new JLabel();
        optimized.setForeground(new Color(0, 100, 90));
        flag.setForeground(new Color(155, 55, 10));
        for (JLabel label : List.of(baseline, optimized, flag)) {
            label.setFont(label.getFont().deriveFont(16f));
            totals.add(label);
        }
        panel.add(totals, BorderLayout.SOUTH);
        Runnable refresh = () -> {
            int budget = slider.getValue();
            title.setText("Бюджет сеанса: " + budget + " байт");
            var rows = demoRows(extra.isSelected());
            Result a = latest(rows, budget), b = priority(rows, budget);
            model.setRowCount(0);
            for (Reading row : rows) {
                model.addRow(new Object[]{row.name, row.bytes, row.score,
                        a.indices.contains(row.index) ? "Передать" : "—",
                        b.indices.contains(row.index) ? "Передать" : "—"});
            }
            baseline.setText(summary("По времени", rows, a, budget));
            optimized.setText(summary("По приоритету", rows, b, budget));
            flag.setText(b.overflow ? "Критическая запись превышает бюджет сеанса" : " ");
        };
        slider.addChangeListener(event -> refresh.run());
        extra.addActionListener(event -> refresh.run());
        refresh.run();
        return panel;
    }

    static void show() {
        JFrame frame = new JFrame("Передача телеметрии");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setContentPane(createPanel());
        frame.pack();
        frame.setLocationRelativeTo(null);
        frame.setVisible(true);
    }

    // Batch input: budget and row count, followed by classified rows from the shared test harness.
    static void batch() {
        Scanner in = new Scanner(System.in, StandardCharsets.UTF_8).useLocale(Locale.ROOT);
        while (in.hasNextInt()) {
            int budget = in.nextInt(), count = in.nextInt();
            var rows = new ArrayList<Reading>();
            for (int i = 0; i < count; i++) {
                rows.add(new Reading(in.nextInt(), in.nextLong(), in.next(), in.nextInt(),
                        in.nextDouble(), in.nextBoolean()));
            }
            var result = priority(rows, budget);
            System.out.println("[" + result.indices + "," + result.overflow + "]");
        }
    }

    static void printPlan(String name, List<Reading> rows, Result plan, int budget) {
        var sent = rows.stream().filter(r -> plan.indices.contains(r.index)).toList();
        System.out.printf(Locale.ROOT, "%s indices=%s bytes=%d/%d score=%.1f overflow=%b%n",
                name, plan.indices, sent.stream().mapToInt(Reading::bytes).sum(), budget,
                sent.stream().mapToDouble(Reading::score).sum(), plan.overflow);
    }

    public static void main(String[] args) {
        if (args.length == 0) SwingUtilities.invokeLater(TelemetryDemo::show);
        else if (args[0].equals("--batch")) batch();
        else {
            int budget = Integer.parseInt(args[0]);
            if (budget < 0) throw new IllegalArgumentException("Budget must be nonnegative");
            var rows = demoRows(Arrays.asList(args).contains("--critical"));
            printPlan("latest", rows, latest(rows, budget), budget);
            printPlan("priority", rows, priority(rows, budget), budget);
        }
    }
}
