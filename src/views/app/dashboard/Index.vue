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
  <div>
    <div class="title-page mb-4">Dashboard</div>
    <v-row>
      <v-col cols="6">
        <div class="font-size-20px mb-2">Unidades</div>
      </v-col>
      <v-col cols="6">
        <div class="font-size-20px mb-2">Pacientes</div>
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="2">
        <card :title="totalizatorsUnits.total.toString()" subtitle="Total" />
      </v-col>
      <v-col cols="2">
        <card :title="totalizatorsUnits.withVacancies.toString()" subtitle="Com vagas" />
      </v-col>
      <v-col cols="2">
        <card :title="totalizatorsUnits.noVacancy.toString()" subtitle="Lotadas" />
      </v-col>
      <v-col cols="2">
        <card :title="totalizatorsPatients.total.toString()" subtitle="Total" />
      </v-col>
      <v-col cols="2">
        <card :title="totalizatorsPatients.withinPeriod.toString()" subtitle="Dentro do período" />
      </v-col>
      <v-col cols="2">
        <card :title="totalizatorsPatients.outsidePeriod.toString()" subtitle="Fora do período" />
      </v-col>
    </v-row>
    <v-row classes="mt-4">
      <v-col cols="6">
        <div class="font-size-20px mb-2">Ocupação das unidades</div>
        <card>
          <template #content-with-body>
            <div class="d-flex justify-content-start align-items-start w-100 h-100">
              <apexchart type="pie" width="380" :options="pieChartUnits.options" :series="pieChartUnits.series"></apexchart>
              <div class="d-flex justify-content-between flex-column flex-lg-grow-1 h-100">
                <div class="pt-3 mb-5">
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
      </v-col>
      <v-col cols="6">
        <div class="font-size-20px mb-2">Pacientes por unidade</div>
        <card>
          <template #content-with-body>
            <div class="d-flex justify-content-start align-items-start w-100 h-100">
              <apexchart type="pie" width="380" :options="pieChartPatients.options" :series="pieChartPatients.series"></apexchart>
              <div class="d-flex justify-content-between flex-column flex-lg-grow-1 h-100">
                <div class="pt-3 mb-5">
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
      </v-col>
    </v-row>
    <v-row classes="mt-4">
      <v-col cols="12">
        <div class="font-size-20px mb-2">Ocupação mensal</div>
        <card classes-without-body="p-4">
          <template #content-without-body>
            <apexchart type="bar" height="300px" :options="barChartOccupancyMonthly.options" :series="barChartOccupancyMonthly.series"></apexchart>
          </template>
        </card>
      </v-col>
    </v-row>
  </div>
</template>

<style lang="scss" scoped>
</style>