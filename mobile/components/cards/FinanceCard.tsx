import { router } from "expo-router";

import Card from "./Card";

import InfoRow from "../common/InfoRow";

import CardTitle from "../common/CardTitle";


type Props = {

    expense:any;

};


export default function FinanceCard({

    expense,

}:Props){


return(

<Card

onPress={()=>


router.push(
`/finance/${expense.id}`
)

}

>


<CardTitle>

{expense.description}

</CardTitle>



<InfoRow

icon="folder"

text={expense.category_name}

/>



<InfoRow

icon="cash"

text={`${expense.amount} MT`}

color="#16a34a"

/>



<InfoRow

icon="calendar"

text={expense.expense_date}

/>



</Card>


);


}