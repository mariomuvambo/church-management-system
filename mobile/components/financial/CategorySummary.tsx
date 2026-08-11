import React from "react";

import {

View,
StyleSheet,

} from "react-native";

import CategoryCard from "../cards/CategoryCard";

type Props={

categories:any[];

};

export default function CategorySummary({

categories,

}:Props){

return(

<View>

{

categories.map((item:any)=>(

<CategoryCard

key={item.category_name}

category={item}

/>

))

}

</View>

);

}