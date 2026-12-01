
<script setup>
import { computed } from "vue";
import { Bar } from "vue-chartjs";

import {
        Chart as ChartJS,
        Title,
        Tooltip,
        Legend,
        BarElement,
        CategoryScale,
        LinearScale
} from "chart.js";

ChartJS.register(
        Title,
        Tooltip,
        Legend,
        BarElement,
        CategoryScale,
        LinearScale
);

const props = defineProps({
        orders: {
            type: Array,
            default: () => []
        }
});

const chartData = computed(() => {
        const pending = props.orders.filter(
            order => order.status === "Pending"
        ).length;

        const inProgress = props.orders.filter(
            order => order.status === "In Progress"
        ).length;

        const completed = props.orders.filter(
            order => order.status === "Completed"
        ).length;

        return {
            labels: ["Pending", "In Progress", "Completed"],
            datasets: [
                {
                    label: "Production Orders",
                    data: [pending, inProgress, completed],
                    backgroundColor: [
                        "#f0ad32",
                        "#2598d5",
                        "#20ad78"
                    ],
                    borderRadius: 8,
                    barThickness: 55
                }
            ]
        };
});

const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            title: {
                display: false
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    precision: 0
                }
            }
        }
};
</script>

<template>
    <div class="chart-container">
        <Bar :data="chartData"
             :options="chartOptions" />
    </div>
</template>

<style scoped>
    .chart-container {
        position: relative;
        width: 100%;
        height: 220px;
    }
</style>
