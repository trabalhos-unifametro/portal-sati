<script lang="ts">
import {defineComponent} from 'vue'
import Card from "@/components/Card.vue";
import {getNameFullMonth} from "@/utils";
import {
  dashboardGraphicOccupationMonthly,
  dashboardGraphicPatients,
  dashboardGraphicUnits,
  dashboardTotalizatorsPatients,
  dashboardTotalizatorsUnits
} from "@/services/dashboard_service";
import type {
  ResponseDashboardGraphicMonthlyOccupation,
  ResponseDashboardGraphicPatients,
  ResponseDashboardGraphicUnits,
  ResponseDashboardTotalizatorsPatients,
  ResponseDashboardTotalizatorsUnits
} from "@/interfaces";
import {Loading} from "@/stores/loading";
import {readSwrCache, writeSwrCache} from "@/utils/swrCache";

export default defineComponent({
  components: {
    Card
  },
  data: (): any => ({
    pieChartUnits: {
      series: [],
      options: {
        chart: {
          width: 380,
          type: 'pie',
        },
        labels: ['Unidades ocupadas', 'Unidades disponíveis'],
        colors: ['#1C6F77', '#32CDD6'],
        responsive: [{
          breakpoint: 480,
          options: {
            chart: {
              width: 200
            }
          }
        }],
        legend: {
          show: false,
        }
      }
    },
    pieChartPatients: {
      series: [],
      options: {
        chart: {
          width: 380,
          type: 'pie',
        },
        labels: ['Pacientes em unidades', 'Pacientes em espera'],
        colors: ['#1C6F77', '#32CDD6'],
        responsive: [{
          breakpoint: 480,
          options: {
            chart: {
              width: 200
            }
          }
        }],
        legend: {
          show: false,
        }
      },
    },
    barChartOccupancyMonthly: {
      options: {
        chart: {
          width: '100%',
          type: 'bar',
          zoom: {
            enabled: false
          }
        },
        plotOptions: {
          bar: {
            borderRadius: 0
          }
        },
        colors: ['#32CDD6', '#1C6F77'],
        xaxis: {
          type: 'category',
          categories: ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'],
          tickAmount: undefined,
          tickPlacement: 'between',
          min: undefined,
          max: undefined,
          range: undefined,
          floating: false,
          decimalsInFloat: undefined,
          overwriteCategories: undefined,
          position: 'bottom',
        },
        legend: {
          markers: {
            width: 20,
            height: 20,
            strokeWidth: 0,
            strokeColor: '#fff',
            radius: 5,
            offsetX: 0,
            offsetY: 0
          },
        },
        tooltip: {
          enabled: true,
          fillSeriesColor: false,
          theme: false,
          custom: function({series, seriesIndex, dataPointIndex, w}: any) {
            return `<div class="tooltip-charts ${seriesIndex === 0 ? 'bg-color-1' : ''}">
              <i class="bi-calendar2-week"></i>
              <span class="tooltip-title">${getNameFullMonth(dataPointIndex)}</span><br/>
              <hr/>
              <span class="tooltip-text">${w.globals.seriesNames[seriesIndex]}: ${series[seriesIndex][dataPointIndex]}</span>
            </div>`
          }
        }
      },
      series: [
        {
          name: 'Vagas',
          data: [],
        },
        {
          name: 'Ocupação',
          data: []
        },
      ],
    },
    totalizatorsUnits: {
      total: 0,
      withVacancies: 0,
      noVacancy: 0,
    },
    totalizatorsPatients: {
      total: 0,
      withinPeriod: 0,
      outsidePeriod: 0,
    },
    load: Loading()
  }),
  methods: {
    applyDashboardSnapshot(snap: any) {
      if (!snap) return
      if (snap.totalizatorsUnits) this.totalizatorsUnits = { ...snap.totalizatorsUnits }
      if (snap.totalizatorsPatients) this.totalizatorsPatients = { ...snap.totalizatorsPatients }
      if (snap.pieChartUnits) this.pieChartUnits.series = [...snap.pieChartUnits]
      if (snap.pieChartPatients) this.pieChartPatients.series = [...snap.pieChartPatients]
      if (snap.barVacancies && snap.barOccupation) {
        this.barChartOccupancyMonthly.series[0].data = [...snap.barVacancies]
        this.barChartOccupancyMonthly.series[1].data = [...snap.barOccupation]
      }
    },
    async getTotalizatorsUnits(): Promise<boolean> {
      return dashboardTotalizatorsUnits()
      .then(response => {
        const totalizators: ResponseDashboardTotalizatorsUnits = response.data
        this.totalizatorsUnits.total = totalizators.total
        this.totalizatorsUnits.noVacancy = totalizators.no_vacancy
        this.totalizatorsUnits.withVacancies = totalizators.with_vacancies
        return true
      })
      .catch(err => {
        console.info(err)
        return false
      })
    },
    async getTotalizatorsPatients(): Promise<boolean> {
      return dashboardTotalizatorsPatients()
      .then(response => {
        const totalizators: ResponseDashboardTotalizatorsPatients = response.data
        this.totalizatorsPatients.total = totalizators.total
        this.totalizatorsPatients.withinPeriod = totalizators.within_period
        this.totalizatorsPatients.outsidePeriod = totalizators.outside_period
        return true
      })
      .catch(err => {
        console.info(err)
        return false
      })
    },
    async getGraphicUnits(): Promise<boolean> {
      return dashboardGraphicUnits().
      then(response => {
        const graphic: ResponseDashboardGraphicUnits = response.data
        this.pieChartUnits.series = [graphic.no_vacancy, graphic.with_vacancies]
        return true
      }).
      catch(err => {
        console.info(err)
        return false
      })
    },
    async getGraphicPatients(): Promise<boolean> {
      return dashboardGraphicPatients().
      then(response => {
        const graphic: ResponseDashboardGraphicPatients = response.data
        this.pieChartPatients.series = [graphic.patients_in_unit, graphic.patients_waiting_unit]
        return true
      }).
      catch(err => {
        console.info(err)
        return false
      })
    },
    async getGraphicMonthlyOccupation(): Promise<boolean> {
      return dashboardGraphicOccupationMonthly().
      then(response => {
        const graphic: ResponseDashboardGraphicMonthlyOccupation[] = response.data ?? []
        const vacancies: number[] = []
        const occupation: number[] = []
        for (const item of graphic) {
          vacancies.push(item.total_vacancies)
          occupation.push(item.total_occupation)
        }
        this.barChartOccupancyMonthly.series[0].data = vacancies
        this.barChartOccupancyMonthly.series[1].data = occupation
        return true
      }).
      catch(err => {
        console.info(err)
        return false
      })
    },
  },
  async mounted() {
    const cached = readSwrCache<any>('dashboard')
    if (cached) {
      this.applyDashboardSnapshot(cached)
    } else {
      this.load.show()
    }
    const results = await Promise.all([
      this.getTotalizatorsUnits(),
      this.getTotalizatorsPatients(),
      this.getGraphicUnits(),
      this.getGraphicPatients(),
      this.getGraphicMonthlyOccupation(),
    ])
    if (results.some(Boolean)) {
      writeSwrCache('dashboard', {
        totalizatorsUnits: this.totalizatorsUnits,
        totalizatorsPatients: this.totalizatorsPatients,
        pieChartUnits: this.pieChartUnits.series,
        pieChartPatients: this.pieChartPatients.series,
        barVacancies: this.barChartOccupancyMonthly.series[0].data,
        barOccupation: this.barChartOccupancyMonthly.series[1].data,
      })
    }
    this.load.hide()
  },
})
</script>

<template>
  <div class="dashboard-page">
    <div class="title-page mb-4">Dashboard</div>

    <div class="row g-3">
      <div class="col-12 col-xl-6">
        <div class="font-size-20px mb-2">Unidades</div>
        <div class="row g-3">
          <div class="col-12 col-sm-4">
            <card :title="totalizatorsUnits.total.toString()" subtitle="Total" />
          </div>
          <div class="col-12 col-sm-4">
            <card :title="totalizatorsUnits.withVacancies.toString()" subtitle="Com vagas" />
          </div>
          <div class="col-12 col-sm-4">
            <card :title="totalizatorsUnits.noVacancy.toString()" subtitle="Lotadas" />
          </div>
        </div>
      </div>

      <div class="col-12 col-xl-6">
        <div class="font-size-20px mb-2">Pacientes</div>
        <div class="row g-3">
          <div class="col-12 col-sm-4">
            <card :title="totalizatorsPatients.total.toString()" subtitle="Total" />
          </div>
          <div class="col-12 col-sm-4">
            <card :title="totalizatorsPatients.withinPeriod.toString()" subtitle="Dentro do período" />
          </div>
          <div class="col-12 col-sm-4">
            <card :title="totalizatorsPatients.outsidePeriod.toString()" subtitle="Fora do período" />
          </div>
        </div>
      </div>
    </div>

    <div class="row g-3 mt-2">
      <div class="col-12 col-xl-6">
        <div class="font-size-20px mb-2">Ocupação das unidades</div>
        <card>
          <template #content-with-body>
            <div class="dashboard-pie-wrapper">
              <div class="dashboard-pie-chart">
                <apexchart type="pie" width="280" :options="pieChartUnits.options" :series="pieChartUnits.series"></apexchart>
              </div>
              <div class="dashboard-pie-legend">
                <div class="pt-2 mb-4">
                  <div class="d-flex justify-content-between align-items-center mb-3 w-100">
                    <div class="d-flex justify-content-start align-items-center">
                      <div class="legend-1"></div>
                      <span>Unidades ocupadas</span>
                    </div>
                    <div class="separate-legend"></div>
                    <span>{{ pieChartUnits.series[0] }}</span>
                  </div>
                  <div class="d-flex justify-content-between align-items-center w-100">
                    <div class="d-flex justify-content-start align-items-center">
                      <div class="legend-2"></div>
                      <span>Unidades disponíveis</span>
                    </div>
                    <div class="separate-legend"></div>
                    <span>{{ pieChartUnits.series[1] }}</span>
                  </div>
                </div>
                <router-link :to="{ name: 'units' }"
                   class="btn btn-outline-dark d-flex justify-content-center align-items-center w-100 fw-semibold">
                  Ir para unidades
                </router-link>
              </div>
            </div>
          </template>
        </card>
      </div>
      <div class="col-12 col-xl-6">
        <div class="font-size-20px mb-2">Pacientes por unidade</div>
        <card>
          <template #content-with-body>
            <div class="dashboard-pie-wrapper">
              <div class="dashboard-pie-chart">
                <apexchart type="pie" width="280" :options="pieChartPatients.options" :series="pieChartPatients.series"></apexchart>
              </div>
              <div class="dashboard-pie-legend">
                <div class="pt-2 mb-4">
                  <div class="d-flex justify-content-between align-items-center mb-3 w-100">
                    <div class="d-flex justify-content-start align-items-center">
                      <div class="legend-1"></div>
                      <span>Pacientes em unidades</span>
                    </div>
                    <div class="separate-legend"></div>
                    <span>{{ pieChartPatients.series[0] }}</span>
                  </div>
                  <div class="d-flex justify-content-between align-items-center w-100">
                    <div class="d-flex justify-content-start align-items-center">
                      <div class="legend-2"></div>
                      <span>Pacientes em espera</span>
                    </div>
                    <div class="separate-legend"></div>
                    <span>{{ pieChartPatients.series[1] }}</span>
                  </div>
                </div>
                <router-link
                  :to="{ name: 'patients' }"
                  class="btn btn-outline-dark d-flex justify-content-center align-items-center w-100 fw-semibold">
                  Ir para pacientes
                </router-link>
              </div>
            </div>
          </template>
        </card>
      </div>
    </div>

    <div class="row g-3 mt-2">
      <div class="col-12">
        <div class="font-size-20px mb-2">Ocupação mensal</div>
        <card classes-without-body="p-3 p-md-4">
          <template #content-without-body>
            <div class="w-100 overflow-hidden">
              <apexchart type="bar" height="300px" :options="barChartOccupancyMonthly.options" :series="barChartOccupancyMonthly.series"></apexchart>
            </div>
          </template>
        </card>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.dashboard-pie-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  width: 100%;
}

.dashboard-pie-chart {
  display: flex;
  justify-content: center;
  align-items: center;
  flex: 0 1 280px;
  max-width: 100%;
  margin: 0 auto;
}

.dashboard-pie-legend {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex: 1 1 220px;
  min-width: 0;
}
</style>