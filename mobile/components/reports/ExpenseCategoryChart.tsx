import {
  Dimensions,
} from "react-native";


import {
  PieChart,
} from "react-native-chart-kit";


const width =
Dimensions.get("window").width;


type Props={

 data:any[];

};


export default function ExpenseCategoryChart({

 data,

}:Props){


 if(!data.length){

  return null;

 }


 return (

  <PieChart

    data={data}

    width={width-30}

    height={220}

    accessor="amount"

    backgroundColor="transparent"

    paddingLeft="15"

    absolute


    chartConfig={{

      color:()=>"#000",

    }}

  />


 );


}