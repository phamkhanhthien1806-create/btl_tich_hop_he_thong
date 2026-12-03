package com.demo.tichhopapi.academic;

import com.demo.tichhopapi.api.ApiContract;
import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Profile("academic & !finance")
@RequestMapping(value = "/api/academic/students", produces = ApiContract.JSON)
public class AcademicController {

  private final AcademicService academic;

  public AcademicController(AcademicService academic) {
    this.academic = academic;
  }

  @GetMapping({"", "/", "/{studentId}"})
  public ApiContract.Lookup<AcademicService.Student> find(
      @PathVariable(required = false) String studentId,
      @RequestParam(defaultValue = "0") long delay,
      @RequestParam(defaultValue = "false") boolean unavailable) {
    ApiContract.validateStudentId(studentId);
    ApiContract.simulate(delay, unavailable);
    return new ApiContract.Lookup<>("academic-service", academic.find(studentId));
  }
}
