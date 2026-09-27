import {
 Dimensions,
} from "react-native";


import {
 BarChart,
} from "react-native-chart-kit";


const width =
Dimensions.get("window").width;


type Props={

 labels:string[];

 values:number[];

};


export default function MonthlyExpenseChart({

 labels,

 values,

}:Props){


 if(!values.length){

  return null;

 }


 return (

  <BarChart

    data={{

      labels,

      datasets:[

        {

          data:values,

        }

      ]

    }}


    width={width-30}


    height={220}


    fromZero


    yAxisLabel=""
    yAxisSuffix=" MT"


    chartConfig={{


      backgroundGradientFrom:"#fff",

      backgroundGradientTo:"#fff",


      decimalPlaces:0,


      color:(opacity=1)=>

        `rgba(220,38,38,${opacity})`,


      labelColor:(opacity=1)=>

        `rgba(0,0,0,${opacity})`,

    }}


    style={{

      borderRadius:16,

      marginVertical:10,

    }}

  />


 );


}